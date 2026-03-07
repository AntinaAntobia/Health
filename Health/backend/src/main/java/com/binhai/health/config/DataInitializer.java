
package com.binhai.health.config;

import com.binhai.health.entity.Resident;
import com.binhai.health.entity.User;
import com.binhai.health.entity.AnalysisReport;
import com.binhai.health.entity.SecurityAudit;
import com.binhai.health.repository.ResidentRepository;
import com.binhai.health.repository.UserRepository;
import com.binhai.health.repository.AnalysisReportRepository;
import com.binhai.health.repository.SecurityAuditRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;

@Configuration
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ResidentRepository residentRepository;

    @Autowired
    private AnalysisReportRepository reportRepository;

    @Autowired
    private SecurityAuditRepository auditRepository;

    @Override
    public void run(String... args) {
        // 初始化用户
        if (userRepository.count() == 0) {
            userRepository.save(User.builder()
                .username("admin")
                .password("123456")
                .fullName("张劲松")
                .email("zhang.js@binhai.gov")
                .role(User.Role.ADMIN)
                .online(false)
                .build());
                
            userRepository.save(User.builder()
                .username("guest")
                .password("user123")
                .fullName("访客用户")
                .email("guest@binhai.gov")
                .role(User.Role.SUPPORT)
                .online(false)
                .build());
        }

        // 初始化居民数据
        if (residentRepository.count() == 0) {
            residentRepository.save(Resident.builder()
                .residentId("BH-2023-0842")
                .name("李正华")
                .gender("男")
                .age(68)
                .phone("13812345678")
                .bloodPressure("128/82")
                .bloodSugar(5.8)
                .status(Resident.HealthStatus.HEALTHY)
                .lastUpdate(LocalDate.now())
                .build());
                
            residentRepository.save(Resident.builder()
                .residentId("BH-2023-1095")
                .name("陈云")
                .gender("女")
                .age(72)
                .phone("13988887777")
                .bloodPressure("145/95")
                .bloodSugar(7.2)
                .status(Resident.HealthStatus.WARNING)
                .lastUpdate(LocalDate.now())
                .build());
                
            residentRepository.save(Resident.builder()
                .residentId("BH-2023-0122")
                .name("王树人")
                .gender("男")
                .age(81)
                .phone("13700001111")
                .bloodPressure("165/105")
                .bloodSugar(12.1)
                .status(Resident.HealthStatus.DANGER)
                .lastUpdate(LocalDate.now())
                .build());
        }

        // 初始化分析报告
        if (reportRepository.count() == 0) {
            reportRepository.save(AnalysisReport.builder()
                .title("2024年Q3滨海市慢病统计报告")
                .type("慢病监控")
                .date("2024-10-15")
                .author("系统自动生成")
                .summary("针对滨海市中老年居民的高血压和糖尿病患病率进行了深度分析，发现发病率较去年下降了2.5%。")
                .status(AnalysisReport.ReportStatus.COMPLETED)
                .build());

            reportRepository.save(AnalysisReport.builder()
                .title("季节性流感流行风险预测")
                .type("流行病预防")
                .date("2024-10-18")
                .author("张劲松")
                .summary("结合气温变化趋势预测下月流感爆发概率，建议加强社区疫苗接种宣传。")
                .status(AnalysisReport.ReportStatus.COMPLETED)
                .build());
        }

        // 初始化安全审计
        if (auditRepository.count() == 0) {
            auditRepository.save(SecurityAudit.builder()
                .checkPoint("数据库加密协议校验")
                .severity(SecurityAudit.Severity.HIGH)
                .targetSystem("核心档案库")
                .lastChecked("2024-10-20")
                .status(SecurityAudit.AuditStatus.RESOLVED)
                .build());

            auditRepository.save(SecurityAudit.builder()
                .checkPoint("异常IP登录频次检测")
                .severity(SecurityAudit.Severity.MEDIUM)
                .targetSystem("网关防火墙")
                .lastChecked("2024-10-21")
                .status(SecurityAudit.AuditStatus.OPEN)
                .build());
        }
    }
}
