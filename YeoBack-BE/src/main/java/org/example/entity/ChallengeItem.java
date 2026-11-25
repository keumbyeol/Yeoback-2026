package org.example.entity;
import jakarta.persistence.*;
import lombok.*;
@Entity @Table(name="challenge_items", uniqueConstraints=@UniqueConstraint(name="uk_challenge_item_code", columnNames={"challenge_id","item_code"}))
@Getter @NoArgsConstructor @AllArgsConstructor @Builder
public class ChallengeItem {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="item_id") private Long itemId;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="challenge_id",nullable=false) private Challenge challenge;
    @Column(name="item_code",nullable=false,length=60) private String itemCode;
    @Column(name="item_name",nullable=false,length=100) private String itemName;
    @Column(length=500) private String description;
    @Column(name="image_url",length=1000) private String imageUrl;
    @Column(name="verification_guide",length=500) private String verificationGuide;
    @Column(name="display_order") private Integer displayOrder;
    public void update(String name,String description,String imageUrl,String guide,Integer order){this.itemName=name;this.description=description;this.imageUrl=imageUrl;this.verificationGuide=guide;this.displayOrder=order;}
}
