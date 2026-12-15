
package com.fitlife.backend.water;

import java.time.LocalDate;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface WaterRepository extends JpaRepository<Water, Long> {

    Optional<Water> findByUserIdAndRecordDate(Long userId, LocalDate recordDate);
}
