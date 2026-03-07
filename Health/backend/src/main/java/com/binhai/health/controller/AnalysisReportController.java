
package com.binhai.health.controller;

import com.binhai.health.entity.AnalysisReport;
import com.binhai.health.repository.AnalysisReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class AnalysisReportController {

    @Autowired
    private AnalysisReportRepository repository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<AnalysisReport> getAllReports() {
        return repository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public AnalysisReport createReport(@RequestBody AnalysisReport report) {
        return repository.save(report);
    }
}
