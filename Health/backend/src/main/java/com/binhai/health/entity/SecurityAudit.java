
package com.binhai.health.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "security_audits")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SecurityAudit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("checkPoint")
    private String checkPoint;

    @Enumerated(EnumType.STRING)
    private Severity severity;

    @JsonProperty("targetSystem")
    private String targetSystem;

    @JsonProperty("lastChecked")
    private String lastChecked;

    @Enumerated(EnumType.STRING)
    private AuditStatus status;

    public enum Severity {
        LOW, MEDIUM, HIGH, CRITICAL
    }

    public enum AuditStatus {
        RESOLVED, OPEN
    }
}
