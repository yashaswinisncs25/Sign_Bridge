package com.signbridge.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class SpaController {
    @RequestMapping(value = {
            "/signin",
            "/register",
            "/lessons",
            "/lessons/{id}",
            "/practice",
            "/translator",
            "/quiz",
            "/studio"
    })
    public String forwardSpaRoutes() {
        return "forward:/index.html";
    }
}
