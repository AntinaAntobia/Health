
package com.binhai.health.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "health_residents")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Resident {
    @Id
    @Column(name = "resident_id")
    @JsonProperty("residentId") // 对应前端 api.ts 中的 residentId
    private String residentId; 

    private String name;
    private String gender;
    private Integer age;
    private String phone;
    
    @Column(name = "blood_pressure")
    @JsonProperty("bloodPressure")
    private String bloodPressure;
    
    @Column(name = "blood_sugar")
    @JsonProperty("bloodSugar")
    private Double bloodSugar;
    
    @Enumerated(EnumType.STRING)
    private HealthStatus status;
    
    @Column(name = "last_update")
    @JsonProperty("lastUpdate")
    private LocalDate lastUpdate;
    
    @Column(name = "medical_notes", length = 1000)
    @JsonProperty("medicalNotes")
    private String medicalNotes;

    public enum HealthStatus {
        HEALTHY, WARNING, DANGER
    }
}
