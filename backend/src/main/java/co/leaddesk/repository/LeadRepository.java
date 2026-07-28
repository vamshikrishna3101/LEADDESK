package co.leaddesk.repository;

import co.leaddesk.entity.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LeadRepository extends JpaRepository<Lead, java.util.UUID> {

    @Query("""
        SELECT l FROM Lead l
        WHERE (:status IS NULL OR l.status = :status)
        AND (:search IS NULL OR :search = ''
             OR LOWER(l.name) LIKE LOWER(CONCAT('%', :search, '%'))
             OR LOWER(l.email) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY l.createdAt DESC
        """)
    List<Lead> search(@Param("status") Lead.Status status, @Param("search") String search);
}
