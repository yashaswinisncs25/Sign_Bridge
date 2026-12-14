package com.signbridge.service;

import com.signbridge.entity.Lesson;
import java.util.List;

public interface LessonService {
    List<Lesson> getPublishedLessons();
    Lesson getLesson(Long id);
    Lesson create(Lesson lesson);
    Lesson update(Long id, Lesson lesson);
    void delete(Long id);
}
