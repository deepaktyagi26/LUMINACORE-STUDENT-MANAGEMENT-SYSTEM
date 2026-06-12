package com.sms.repository;

import com.sms.entity.AssignmentSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, Long> {
    Optional<AssignmentSubmission> findByAssignmentAssignmentIdAndStudentStudentId(Long assignmentId, Long studentId);
    List<AssignmentSubmission> findByStudentStudentId(Long studentId);
    List<AssignmentSubmission> findByAssignmentAssignmentId(Long assignmentId);
    long countByAssignmentTeacherTeacherIdAndStatus(Long teacherId, AssignmentSubmission.SubmissionStatus status);
}
