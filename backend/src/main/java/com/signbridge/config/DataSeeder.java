package com.signbridge.config;

import com.signbridge.entity.Category;
import com.signbridge.entity.LearnerProfile;
import com.signbridge.entity.Lesson;
import com.signbridge.entity.QuizQuestion;
import com.signbridge.repository.CategoryRepository;
import com.signbridge.repository.LearnerProfileRepository;
import com.signbridge.repository.LessonRepository;
import com.signbridge.repository.QuizQuestionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedData(CategoryRepository categories,
                               LessonRepository lessons,
                               QuizQuestionRepository quizzes,
                               LearnerProfileRepository profiles) {
        return args -> {
            if (profiles.findByLearnerId("default").isEmpty()) {
                LearnerProfile profile = new LearnerProfile();
                profile.setLearnerId("default");
                profile.setDisplayName("Alex");
                profile.setPreferredLanguage("ISL");
                profile.setTotalXp(120);
                profile.setCurrentStreak(3);
                profile.setDailyGoalMinutes(15);
                profile.setTodayMinutes(5);
                profiles.save(profile);
            }

            if (categories.count() > 0) {
                return;
            }

            Category alphabet = categories.save(new Category("Alphabet & Fingerspelling", "Master manual alphabets and spelling names smoothly", "🔤", "#176b49", 1));
            Category greetings = categories.save(new Category("Everyday Greetings", "Warm hellos, thank yous, and polite conversation starters", "👋", "#2b6cb0", 2));
            Category family = categories.save(new Category("Family & People", "Signs for loved ones, friends, and community members", "👨‍👩‍👧‍👦", "#b7791f", 3));
            Category numbers = categories.save(new Category("Numbers & Time", "Counting, days, and telling time in daily life", "🔢", "#6b46c1", 4));
            Category emotions = categories.save(new Category("Emotions & Expressions", "Express feelings clearly with hands and facial grammar", "😊", "#c53030", 5));
            Category daily = categories.save(new Category("Emergency & Daily Needs", "Essential signs for help, water, food, and directions", "🆘", "#0d9488", 6));

            List<Lesson> seedLessons = List.of(
                lesson("Hello & Warm Welcome", "Learn the universal friendly greeting used to start any conversation.", "ISL", "Hello / Namaste",
                    "Raise your dominant open hand near your forehead or temple and move it outward in a gentle salute-like arc, paired with a warm smile.",
                    "Flat open palm, fingers together", "Small outward arc from the temple", "Forehead / Temple level",
                    "Facial expression carries half the warmth—always smile when signing Hello!", "👋", "BEGINNER", 4, 25, greetings),

                lesson("Thank You & Gratitude", "Express sincere appreciation in everyday conversations.", "ASL", "Thank You",
                    "Touch your fingertips to your chin with a flat hand, then move your hand smoothly forward and slightly downward toward the person you are thanking.",
                    "Flat B-hand, fingers together", "Forward and slightly downward arc", "Chin / Lips",
                    "Avoid starting on the cheek—start cleanly from the chin so it isn't confused with other signs.", "🙏", "BEGINNER", 4, 25, greetings),

                lesson("Please & Polite Requests", "Add politeness to any request with one smooth circular motion.", "ASL", "Please",
                    "Place your flat dominant hand over the center of your chest and rub it in a gentle clockwise circle.",
                    "Flat open palm", "Smooth circular motion", "Center of chest",
                    "Keep your shoulders relaxed and maintain eye contact while making the circular motion.", "🤲", "BEGINNER", 3, 20, greetings),

                lesson("I Love You (ILY)", "The iconic combined handshape representing I, L, and Y together.", "ASL", "I Love You",
                    "Extend your thumb, index finger, and pinky finger while folding your middle and ring fingers inward toward your palm.",
                    "Combined I + L + Y handshape", "Hold steady or gentle side-to-side sway", "Neutral chest/shoulder space",
                    "This is one of the most recognized signs worldwide—keep your palm facing forward.", "🤟", "BEGINNER", 3, 30, greetings),

                lesson("Fingerspelling A–E", "Build your foundation with the first five letters of the manual alphabet.", "ASL", "Letters A, B, C, D, E",
                    "Practice transitioning cleanly between A (closed fist, thumb beside index), B (flat palm, thumb tucked), C (curved cup), D (index up, thumb touches middle), and E (curled fingertips resting on thumb).",
                    "Sequential A-B-C-D-E shapes", "Smooth wrist-steady transitions", "Dominant shoulder height",
                    "Do not bounce your hand between letters; keep your elbow relaxed at your side.", "🔤", "BEGINNER", 6, 35, alphabet),

                lesson("ISL Two-Handed Vowels", "Learn how Indian Sign Language represents vowels on the fingers.", "ISL", "A, E, I, O, U Vowels",
                    "In ISL, vowels are indicated by pointing with your dominant index finger to the tips of the thumb (A), index (E), middle (I), ring (O), and pinky (U) of your open non-dominant hand.",
                    "Non-dominant open hand + dominant index pointer", "Tap each fingertip in sequence", "Chest level",
                    "Keep your non-dominant palm angled slightly toward your viewer so each finger tap is clearly visible.", "🖐️", "BEGINNER", 7, 35, alphabet),

                lesson("Spelling Your Name", "Put fingerspelling into action by introducing yourself fluently.", "ISL", "My Name Is...",
                    "Sign 'MY' (flat hand on chest), 'NAME' (two-finger tap), and then smoothly fingerspell your first name at a steady rhythm.",
                    "Flat hand -> H-hand tap -> Letters", "Steady forward-facing spelling", "Upper chest / Shoulder",
                    "Clarity beats speed! Pause briefly between first and last names.", "🪪", "INTERMEDIATE", 8, 40, alphabet),

                lesson("Mother & Father", "Essential family signs anchored around the chin and forehead.", "ASL", "Mother / Father",
                    "With an open 5-hand, tap your thumb to your chin for 'Mother' and to your forehead for 'Father'. Notice how female family signs sit near the lower face and male signs near the upper face.",
                    "Open 5-handspread", "Double gentle tap with thumb", "Chin (Mother) / Forehead (Father)",
                    "Remember the golden rule: upper face = male family, lower face = female family!", "👨‍👩‍👧", "BEGINNER", 5, 25, family),

                lesson("Friend & Bestie", "Show connection and camaraderie by linking index fingers.", "ASL", "Friend",
                    "Hook your two index fingers together once, then flip their positions and hook them together again.",
                    "Curved X-index fingers", "Hook, flip, and hook again", "Neutral chest space",
                    "Think of two people linking arms—that's the visual metaphor behind this sign.", "🤝", "BEGINNER", 4, 25, family),

                lesson("Family & Community", "Bring both hands together in a circle to represent family.", "ISL", "Family",
                    "Form 'F' or curved C-hands with both hands, touch thumbs and index fingers in front of you, and sweep outward in a circle until your pinkies meet.",
                    "Both F-hands / C-hands", "Outward circular sweep", "In front of chest",
                    "The circular motion symbolizes a united circle of people.", "🏡", "INTERMEDIATE", 6, 30, family),

                lesson("Numbers 1 to 10", "Count clearly from 1 to 10 with proper palm orientation.", "ASL", "Numbers 1–10",
                    "For 1–5, keep your palm facing inward (except 3 uses thumb + index + middle). For 6–9, turn your palm outward and touch your thumb to pinky (6), ring (7), middle (8), and index (9). For 10, give a thumbs-up and shake gently.",
                    "1–5 inward, 6–9 outward, 10 thumbs-up", "Crisp finger transitions & 10 wiggle", "Shoulder height",
                    "Palm orientation matters! Watch 1–5 inward vs. 6–9 outward.", "🔢", "BEGINNER", 6, 30, numbers),

                lesson("Morning, Afternoon & Night", "Express parts of the day using the horizon arm.", "ISL", "Time of Day",
                    "Use your non-dominant forearm horizontally as the horizon. For Morning, raise your dominant arm up like the rising sun; for Night, arc your dominant hand down over the horizon.",
                    "Flat hand / Curved arm", "Sun rising or setting arc", "Neutral chest space",
                    "Visualize the sun moving across your horizon arm—it makes all time signs intuitive!", "🌅", "INTERMEDIATE", 7, 35, numbers),

                lesson("What Time Is It?", "Ask for the time politely by tapping your wrist.", "ASL", "What Time?",
                    "Tap your index finger twice on the wrist of your non-dominant hand (as if pointing to a wristwatch), accompanied by a curious raised-eyebrow WH-question expression.",
                    "Index finger + flat wrist", "Two crisp taps on wrist", "Non-dominant wrist",
                    "In sign language, WH-questions (who, what, when, where) use furrowed or lowered brows—practice in the mirror!", "⌚", "BEGINNER", 4, 25, numbers),

                lesson("Happy & Excited", "Radiate joy with upward brushing motions on the chest.", "ASL", "Happy",
                    "Brush both flat hands upward repeatedly on your chest with a bright, joyful facial expression.",
                    "Flat open palms", "Upward double brush", "Upper chest",
                    "Upward movements almost always correspond to positive emotions in sign languages.", "😄", "BEGINNER", 4, 25, emotions),

                lesson("Sorry & Empathy", "Apologize sincerely with a gentle circular fist motion.", "ASL", "Sorry",
                    "Make an 'A' fist and rub it in a small circle over your heart/chest while showing a sincere, apologetic facial expression.",
                    "Closed A-fist", "Slow circular motion", "Center of chest",
                    "Avoid rushing the circle—a slower motion conveys genuine empathy.", "💚", "BEGINNER", 4, 25, emotions),

                lesson("Calm, Proud & Confident", "Express deeper emotional states for richer storytelling.", "ISL", "Confident / Proud",
                    "Place your thumb against your lower torso and sweep upward to your upper chest to show pride and confidence.",
                    "A-hand with thumb extended", "Upward sweep along torso", "Lower to upper chest",
                    "Stand tall while signing—body posture reinforces emotional clarity.", "🌟", "ADVANCED", 8, 45, emotions),

                lesson("Help & Support", "An essential everyday and emergency sign everyone should know.", "ASL", "Help",
                    "Place your closed dominant fist (thumbs-up) onto your flat non-dominant palm, and lift both hands upward together.",
                    "Thumbs-up A-hand on flat palm", "Lift upward together", "Neutral space",
                    "To sign 'Help me', pull both hands toward yourself; 'Help you', push slightly forward.", "🆘", "BEGINNER", 4, 30, daily),

                lesson("Water & Drink", "Ask for water clearly in restaurants, travel, or emergencies.", "ASL", "Water",
                    "Form a 'W' handshape (three middle fingers up) and tap your index finger gently against your chin twice.",
                    "W-handshape (3 fingers)", "Two gentle taps", "Chin",
                    "Remember: W on the chin = Water!", "💧", "BEGINNER", 3, 20, daily)
            );

            lessons.saveAll(seedLessons);

            List<QuizQuestion> seedQuestions = List.of(
                quiz("Which handshape is used to sign 'Water' in ASL?", "Tap twice against the chin", "💧", "ASL",
                    "W-handshape", "C-handshape", "Flat B-hand", "Thumbs-up", "A",
                    "'Water' uses the W-handshape tapped gently against the chin twice.", daily),

                quiz("How do you sign 'Thank You' in ASL?", "Smooth forward arc", "🙏", "ASL",
                    "Wave both hands overhead", "Touch fingertips to chin and move forward", "Tap your shoulder twice", "Cross arms over chest", "B",
                    "Start with fingertips touching the chin and move smoothly forward toward the listener.", greetings),

                quiz("In ASL family signs, where are female family signs (like Mother) typically located?", "Facial location rule", "👨‍👩‍👧", "ASL",
                    "Top of the head", "Near the lower face / chin", "On the shoulder", "Behind the ear", "B",
                    "Female family signs (Mother, Grandmother, Sister) are anchored near the lower face/chin, while male signs sit near the forehead.", family),

                quiz("How are vowels represented in Indian Sign Language (ISL) fingerspelling?", "Two-handed system", "🖐️", "ISL",
                    "Pointing to the 5 fingertips of the open non-dominant hand", "Drawing letters in the air", "Using only the pinky finger", "Clapping between consonants", "A",
                    "ISL represents A, E, I, O, U by pointing to the thumb, index, middle, ring, and pinky tips respectively.", alphabet),

                quiz("What does the 'I Love You' (ILY) handshape combine?", "Three letters in one hand", "🤟", "ASL",
                    "A, B, and C", "I, L, and Y", "X, Y, and Z", "H, I, and J", "B",
                    "The ILY sign combines I (pinky), L (thumb + index), and Y (thumb + pinky).", greetings),

                quiz("How do you sign 'Help'?", "Essential support sign", "🆘", "ASL",
                    "Tap your wrist twice", "Place a thumbs-up fist on your flat palm and lift", "Point both index fingers down", "Clap once loudly", "B",
                    "Resting a thumbs-up fist on an open palm and lifting upward means 'Help'.", daily),

                quiz("Which motion represents 'Please'?", "Polite request", "🤲", "ASL",
                    "Circular rub with flat palm on chest", "Upward brush on chin", "Double tap on forehead", "Side-to-side wave", "A",
                    "A flat palm moving in a gentle circle over the center of the chest means 'Please'.", greetings),

                quiz("For ASL numbers 6 to 9, which direction should your palm face?", "Palm orientation", "🔢", "ASL",
                    "Inward toward yourself", "Outward toward the viewer", "Downward to the floor", "Sideways", "B",
                    "Numbers 1–5 face inward (mostly), whereas 6–9 face outward so the thumb-to-finger contact is clear.", numbers),

                quiz("What visual metaphor is used for 'Morning' and 'Night' in ISL?", "Time of day", "🌅", "ISL",
                    "Turning a doorknob", "The sun rising or setting over a horizontal forearm", "Tapping a watch", "Counting on fingers", "B",
                    "Your non-dominant forearm acts as the horizon while your dominant hand shows the sun rising or setting.", numbers),

                quiz("Which facial expression is essential when signing 'Happy'?", "Non-manual markers", "😄", "ASL",
                    "Neutral, blank face", "A bright, joyful smile", "Furrowed eyebrows", "Closed eyes", "B",
                    "Facial expressions are grammatical in sign language—positive signs require matching joyful expressions.", emotions)
            );

            quizzes.saveAll(seedQuestions);
        };
    }

    private Lesson lesson(String title, String description, String lang, String signName,
                          String explanation, String handshape, String movement, String location,
                          String tips, String emoji, String difficulty, int minutes, int xp, Category cat) {
        Lesson l = new Lesson();
        l.setTitle(title);
        l.setDescription(description);
        l.setSignLanguage(lang);
        l.setSignName(signName);
        l.setExplanation(explanation);
        l.setHandshape(handshape);
        l.setMovement(movement);
        l.setLocation(location);
        l.setTips(tips);
        l.setEmoji(emoji);
        l.setDifficulty(difficulty);
        l.setEstimatedMinutes(minutes);
        l.setXpReward(xp);
        l.setPublished(true);
        l.setCategory(cat);
        return l;
    }

    private QuizQuestion quiz(String question, String prompt, String emoji, String lang,
                              String a, String b, String c, String d, String correct,
                              String explanation, Category cat) {
        QuizQuestion q = new QuizQuestion();
        q.setQuestion(question);
        q.setSignPrompt(prompt);
        q.setEmojiHint(emoji);
        q.setSignLanguage(lang);
        q.setOptionA(a);
        q.setOptionB(b);
        q.setOptionC(c);
        q.setOptionD(d);
        q.setCorrectOption(correct);
        q.setExplanation(explanation);
        q.setCategory(cat);
        return q;
    }
}
