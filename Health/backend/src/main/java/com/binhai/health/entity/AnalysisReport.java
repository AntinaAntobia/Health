
package com.binhai.health.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "analysis_reports")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalysisReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String type;
    private String date;
    private String author;
    
    @Column(length = 1000)
    private String summary;

    @Enumerated(EnumType.STRING)
    private ReportStatus status;

    public enum ReportStatus {
        COMPLETED, PENDING
    }
}
