
package com.senai.apiusuarios;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class ApiusuariosApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiusuariosApplication.class, args);
    }
}
