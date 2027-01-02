package com.chunkbook.user;

import com.chunkbook.TestcontainersConfig;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;

@SpringBootTest
@Import(TestcontainersConfig.class)
@Transactional
public class UserRepositoryTest {
    @Autowired
    private EntityManager em;

    @Autowired
    private UserRepository userRepository;

    @Test
    @DisplayName("이메일로 회원을 조회할 수 있다")
    void findByEmail() {
        User user = new User("test@example.com", "기존이름", "pwd");
        userRepository.save(user);
        em.flush();
        em.clear();

        User found = userRepository.findByEmail("test@example.com").orElseThrow();
        assertThat(found.getEmail()).isEqualTo("test@example.com");
    }

    @Test
    @DisplayName("changeName으로 이름을 바꾸면 DB에 반영된다")
    void changeName() {
        User user = new User("change@example.com", "기존이름", "pwd");
        userRepository.save(user);
        em.flush();
        em.clear();

        User found = userRepository.findByEmail("change@example.com").orElseThrow();
        found.changeName("새이름");
        em.flush();
        em.clear();

        User updated = userRepository.findById(found.getId()).orElseThrow();
        assertThat(updated.getName()).isEqualTo("새이름");
    }
}
