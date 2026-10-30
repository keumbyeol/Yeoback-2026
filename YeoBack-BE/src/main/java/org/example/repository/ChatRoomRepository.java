package org.example.repository;

import org.example.entity.ChatRoom;
import org.example.entity.ChatRoomType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ChatRoomRepository extends JpaRepository<ChatRoom, Long> {

    Optional<ChatRoom> findByDirectKey(String directKey);

    Optional<ChatRoom> findByPlanner_PlannerIdAndRoomType(Long plannerId, ChatRoomType roomType);

    boolean existsByPlanner_PlannerIdAndRoomType(Long plannerId, ChatRoomType roomType);

    // 일반 채팅방 목록. 플래너 채팅방은 PlannerMember 기반으로 별도 조회합니다.
    @Query("""
            SELECT DISTINCT r FROM ChatRoom r
            JOIN ChatRoomMember m ON m.room = r
            WHERE m.user.userId = :userId
              AND r.roomType <> :excludedType
            ORDER BY r.createdAt DESC
            """)
    List<ChatRoom> findMyNonPlannerRooms(
            @Param("userId") Long userId,
            @Param("excludedType") ChatRoomType excludedType);

    @Query("""
            SELECT r FROM ChatRoom r
            WHERE r.roomType = :type
              AND (r.planner.owner.userId = :userId OR EXISTS (
                  SELECT pm.memberId FROM PlannerMember pm
                  WHERE pm.planner = r.planner AND pm.user.userId = :userId
              ))
            ORDER BY r.createdAt DESC
            """)
    List<ChatRoom> findMyPlannerRooms(
            @Param("userId") Long userId,
            @Param("type") ChatRoomType type);
}
