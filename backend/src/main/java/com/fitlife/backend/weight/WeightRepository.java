
package com.fitlife.backend.weight;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WeightRepository extends JpaRepository<Weight, Long> {

    List<Weight> findByUserIdOrderByRecordDateAsc(Long userId);

}
