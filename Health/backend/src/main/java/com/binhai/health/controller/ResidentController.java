
package com.binhai.health.controller;

import com.binhai.health.entity.Resident;
import com.binhai.health.repository.ResidentRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/residents")
@CrossOrigin(origins = "*") // 允许前端开发环境跨域
public class ResidentController {

    @Autowired
    private ResidentRepository residentRepository;

    @GetMapping
    public List<Resident> getResidents(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) Integer minAge,
            @RequestParam(required = false) Integer maxAge,
            @RequestParam(required = false) String status) {

        return residentRepository.findAll((Specification<Resident>) (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (name != null && !name.trim().isEmpty()) {
                predicates.add(cb.like(root.get("name"), "%" + name + "%"));
            }
            if (gender != null && !gender.trim().isEmpty()) {
                predicates.add(cb.equal(root.get("gender"), gender));
            }
            if (minAge != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("age"), minAge));
            }
            if (maxAge != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("age"), maxAge));
            }
            if (status != null && !status.trim().isEmpty()) {
                try {
                    Resident.HealthStatus healthStatus = Resident.HealthStatus.valueOf(status.toUpperCase());
                    predicates.add(cb.equal(root.get("status"), healthStatus));
                } catch (IllegalArgumentException e) {
                    // 忽略无效的状态参数
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        });
    }

    @PostMapping
    public Resident createResident(@RequestBody Resident resident) {
        resident.setLastUpdate(LocalDate.now());
        if (resident.getResidentId() == null || resident.getResidentId().isEmpty()) {
            resident.setResidentId("BH-" + LocalDate.now().getYear() + "-" + (int)(Math.random() * 9000 + 1000));
        }
        return residentRepository.save(resident);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Resident> updateResident(@PathVariable String id, @RequestBody Resident details) {
        return residentRepository.findById(id).map(resident -> {
            resident.setName(details.getName());
            resident.setGender(details.getGender());
            resident.setAge(details.getAge());
            resident.setPhone(details.getPhone());
            resident.setBloodPressure(details.getBloodPressure());
            resident.setBloodSugar(details.getBloodSugar());
            resident.setStatus(details.getStatus());
            resident.setMedicalNotes(details.getMedicalNotes());
            resident.setLastUpdate(LocalDate.now());
            return ResponseEntity.ok(residentRepository.save(resident));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteResident(@PathVariable String id) {
        return residentRepository.findById(id).map(resident -> {
            residentRepository.delete(resident);
            return ResponseEntity.noContent().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
