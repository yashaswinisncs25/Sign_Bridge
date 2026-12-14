package com.signbridge.controller;

import com.signbridge.entity.Lesson;
import com.signbridge.service.LessonService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/lessons")
public class LessonController {
    private final LessonService service;

    public LessonController(LessonService service) {
        this.service = service;
    }

    @GetMapping
    public List<Lesson> all(@RequestParam(required = false) String search,
                            @RequestParam(required = false) Long categoryId,
                            @RequestParam(required = false) String language,
                            @RequestParam(required = false) String difficulty) {
        return service.getPublishedLessons().stream()
                .filter(l -> search == null || search.isBlank()
                        || (l.getTitle() != null && l.getTitle().toLowerCase().contains(search.toLowerCase()))
                        || (l.getSignName() != null && l.getSignName().toLowerCase().contains(search.toLowerCase()))
                        || (l.getDescription() != null && l.getDescription().toLowerCase().contains(search.toLowerCase())))
                .filter(l -> categoryId == null || (l.getCategory() != null && categoryId.equals(l.getCategory().getId())))
                .filter(l -> language == null || language.isBlank() || "ALL".equalsIgnoreCase(language)
                        || language.equalsIgnoreCase(l.getSignLanguage()))
                .filter(l -> difficulty == null || difficulty.isBlank() || "ALL".equalsIgnoreCase(difficulty)
                        || difficulty.equalsIgnoreCase(l.getDifficulty()))
                .toList();
    }

    @GetMapping("/{id}")
    public Lesson one(@PathVariable Long id) {
        return service.getLesson(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Lesson create(@Valid @RequestBody Lesson lesson) {
        return service.create(lesson);
    }

    @PutMapping("/{id}")
    public Lesson update(@PathVariable Long id, @Valid @RequestBody Lesson lesson) {
        return service.update(id, lesson);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
