package com.sms.repository;

import com.sms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    Optional<User> findByResetToken(String token);

    @Query("SELECT u FROM User u WHERE u.school.schoolId = :sid AND u.role = :role AND u.isActive = true")
    List<User> findActiveBySchoolAndRole(@Param("sid") Long schoolId, @Param("role") User.Role role);
}
