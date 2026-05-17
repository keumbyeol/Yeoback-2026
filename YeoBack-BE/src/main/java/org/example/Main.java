package org.example;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

@SpringBootApplication(exclude = {UserDetailsServiceAutoConfiguration.class})
public class Main {
    public static void main(String[] args) {
        // 이 한 줄이 서버를 실제로 가동시킵니다!
        SpringApplication.run(Main.class, args);
    }
}
