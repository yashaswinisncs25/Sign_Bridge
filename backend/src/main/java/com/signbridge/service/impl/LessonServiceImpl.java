package com.signbridge.service.impl;

import com.signbridge.entity.Lesson;
import com.signbridge.exception.ResourceNotFoundException;
import com.signbridge.repository.CategoryRepository;
import com.signbridge.repository.LessonRepository;
import com.signbridge.service.LessonService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class LessonServiceImpl implements LessonService {
    private final LessonRepository repository;
    private final CategoryRepository categoryRepository;

    public LessonServiceImpl(LessonRepository repository, CategoryRepository categoryRepository) {
        this.repository = repository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Lesson> getPublishedLessons() {
        return repository.findByPublishedTrueOrderByTitleAsc();
    }

    @Override
    @Transactional(readOnly = true)
    public Lesson getLesson(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + id));
    }

    @Override
    public Lesson create(Lesson lesson) {
        if (lesson.getCategory() != null && lesson.getCategory().getId() != null) {
            categoryRepository.findById(lesson.getCategory().getId()).ifPresent(lesson::setCategory);
        }
        return repository.save(lesson);
    }

    @Override
    public Lesson update(Long id, Lesson lesson) {
        Lesson current = getLesson(id);
        current.setTitle(lesson.getTitle());
        current.setDescription(lesson.getDescription());
        current.setSignLanguage(lesson.getSignLanguage());
        current.setSignName(lesson.getSignName());
        current.setExplanation(lesson.getExplanation());
        current.setHandshape(lesson.getHandshape());
        current.setMovement(lesson.getMovement());
        current.setLocation(lesson.getLocation());
        current.setTips(lesson.getTips());
        current.setEmoji(lesson.getEmoji());
        current.setImageUrl(lesson.getImageUrl());
        current.setVideoUrl(lesson.getVideoUrl());
        current.setDifficulty(lesson.getDifficulty());
        current.setEstimatedMinutes(lesson.getEstimatedMinutes());
        current.setXpReward(lesson.getXpReward());
        current.setPublished(lesson.isPublished());
        if (lesson.getCategory() != null && lesson.getCategory().getId() != null) {
            categoryRepository.findById(lesson.getCategory().getId()).ifPresent(current::setCategory);
        } else {
            current.setCategory(lesson.getCategory());
        }
        return repository.save(current);
    }

    @Override
    public void delete(Long id) {
        repository.delete(getLesson(id));
    }
}
