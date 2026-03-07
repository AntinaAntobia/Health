
package com.binhai.health.controller;

import com.binhai.health.entity.SecurityAudit;
import com.binhai.health.repository.SecurityAuditRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audits")
@CrossOrigin(origins = "*")
public class SecurityAuditController {

    @Autowired
    private SecurityAuditRepository repository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<SecurityAudit> getAllAudits() {
        return repository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public SecurityAudit createAudit(@RequestBody SecurityAudit audit) {
        return repository.save(audit);
    }
}
