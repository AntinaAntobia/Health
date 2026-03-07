
package com.binhai.health.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "sys_users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;

    @JsonProperty("fullName")
    private String fullName;
    
    private String email;

    @Enumerated(EnumType.STRING)
    private Role role;

    private boolean online;
    
    @JsonProperty("lastLogin")
    private LocalDateTime lastLogin;

    @JsonProperty("avatarData")
    @Column(columnDefinition = "TEXT")
    private String avatarData;

    public enum Role {
        ADMIN, SUPPORT, USER
    }
}
