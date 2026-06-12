package com.sms;

import com.sms.entity.*;
import com.sms.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.time.LocalDate;

@SpringBootApplication
@EnableAsync
@EnableJpaAuditing 
public class DemoApplication {

	public static void main(String[] args) {
		SpringApplication.run(DemoApplication.class, args);
	}

	@Bean
	public CommandLineRunner seedDemoUser(
			UserRepository userRepository, 
			StudentRepository studentRepository, 
			SchoolClassRepository classRepository, 
			AcademicYearRepository academicYearRepository, 
			PasswordEncoder passwordEncoder) {
		return args -> {
			String email = "subhivats512@gmail.com";
			if (!userRepository.existsByEmail(email)) {
				SchoolClass cls = classRepository.findById(1L).orElse(null);
				AcademicYear year = academicYearRepository.findBySchoolSchoolIdAndIsCurrentTrue(1L).orElse(null);
				
				if (cls != null && year != null) {
					School school = new School();
					school.setSchoolId(1L);

					User user = User.builder()
							.school(school)
							.role(User.Role.STUDENT)
							.fullName("Subhi Vats")
							.email(email)
							.phone("9876543210")
							.passwordHash(passwordEncoder.encode("S@hubh#12345"))
							.gender(User.Gender.female)
							.dateOfBirth(LocalDate.of(2000, 1, 1))
							.address("Greenfield Colony")
							.isActive(true)
							.build();
					user = userRepository.save(user);

					Student student = Student.builder()
							.user(user)
							.school(school)
							.schoolClass(cls)
							.academicYear(year)
							.rollNumber("S-2026-999")
							.admissionNumber("ADM-99999")
							.admissionDate(LocalDate.now())
							.build();
					studentRepository.save(student);
					System.out.println("✅ Seeded demo student user subhivats512@gmail.com successfully!");
				}
			}
		};
	}
}
