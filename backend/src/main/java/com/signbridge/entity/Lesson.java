package com.signbridge.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "lessons")
public class Lesson {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String title;

    @Column(length = 2000)
    private String description;

    private String signLanguage = "ISL";
    private String signName;

    @Column(length = 2000)
    private String explanation;

    @Column(length = 500)
    private String handshape;

    @Column(length = 500)
    private String movement;

    @Column(length = 500)
    private String location;

    @Column(length = 1000)
    private String tips;

    private String emoji = "🤟";
    private String imageUrl;
    private String videoUrl;
    private String difficulty = "BEGINNER";
    private Integer estimatedMinutes = 5;
    private Integer xpReward = 25;
    private boolean published = true;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    private Category category;

    public Lesson() {}

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getSignLanguage() { return signLanguage; }
    public void setSignLanguage(String signLanguage) { this.signLanguage = signLanguage; }
    public String getSignName() { return signName; }
    public void setSignName(String signName) { this.signName = signName; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
    public String getHandshape() { return handshape; }
    public void setHandshape(String handshape) { this.handshape = handshape; }
    public String getMovement() { return movement; }
    public void setMovement(String movement) { this.movement = movement; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getTips() { return tips; }
    public void setTips(String tips) { this.tips = tips; }
    public String getEmoji() { return emoji; }
    public void setEmoji(String emoji) { this.emoji = emoji; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public Integer getEstimatedMinutes() { return estimatedMinutes; }
    public void setEstimatedMinutes(Integer estimatedMinutes) { this.estimatedMinutes = estimatedMinutes; }
    public Integer getXpReward() { return xpReward; }
    public void setXpReward(Integer xpReward) { this.xpReward = xpReward; }
    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }
    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }
}
