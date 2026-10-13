
package org.example.repository;

import org.example.entity.MapRegion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MapRegionRepository
        extends JpaRepository<MapRegion, Long> {

    List<MapRegion>
    findByMapTemplate_MapTemplateIdOrderByDisplayOrderAsc(
            Long mapTemplateId
    );

    boolean existsByMapTemplate_MapTemplateIdAndRegionCode(
            Long mapTemplateId,
            String regionCode
    );
}
