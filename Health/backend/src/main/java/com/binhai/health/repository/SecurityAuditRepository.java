
package com.binhai.health.repository;

import com.binhai.health.entity.SecurityAudit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SecurityAuditRepository extends JpaRepository<SecurityAudit, Long> {
}
