




package com.sms.repository;

import com.sms.entity.Notice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, Long> {

    @Query("""
        SELECT n FROM Notice n
        WHERE n.school.schoolId = :sid AND n.isPublished = true
          AND (
            n.audience = com.sms.entity.Notice$Audience.all
            OR CAST(n.audience AS string) = :audience
            OR (:audience = 'students' AND n.audience = com.sms.entity.Notice$Audience.class_)
            OR (:audience = 'teachers' AND n.audience = com.sms.entity.Notice$Audience.class_)
          )
          AND (n.expiresAt IS NULL OR n.expiresAt > CURRENT_TIMESTAMP)
        ORDER BY n.publishedAt DESC
        """)
    Page<Notice> findActiveForAudience(@Param("sid") Long schoolId,
                                       @Param("audience") String audience,
                                       Pageable pageable);

    @Query("""
        SELECT n FROM Notice n
        WHERE n.school.schoolId = :sid AND n.isPublished = true
          AND (n.expiresAt IS NULL OR n.expiresAt > CURRENT_TIMESTAMP)
        ORDER BY n.publishedAt DESC
        """)
    Page<Notice> findActiveForSchool(@Param("sid") Long schoolId, Pageable pageable);

    Page<Notice> findBySchoolSchoolId(Long schoolId, Pageable pageable);
}

