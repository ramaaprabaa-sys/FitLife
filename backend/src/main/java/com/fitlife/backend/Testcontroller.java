
package com.fitlife.backend;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class Testcontroller {

    @GetMapping("/api/test")
    public String test() {
        return "FitLife Backend is working successfully!";
    }
}
