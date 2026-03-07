
package com.binhai.health.controller;

import com.binhai.health.entity.AuditLog;
import com.binhai.health.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/logs")
@CrossOrigin(origins = "*")
public class AuditLogController {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @GetMapping
    public List<AuditLog> getLogs() {
        return auditLogRepository.findAllByOrderByIdDesc();
    }

    @PostMapping
    public AuditLog createLog(@RequestBody AuditLog log) {
        return auditLogRepository.save(log);
    }
}
