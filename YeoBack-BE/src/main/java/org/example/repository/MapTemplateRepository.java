
package org.example.repository;

import org.example.entity.MapTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MapTemplateRepository
        extends JpaRepository<MapTemplate, Long> {

    List<MapTemplate> findAllByOrderByMapTemplateIdDesc();
}
