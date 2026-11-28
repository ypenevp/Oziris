package com.oziris.server;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {"app.collection.cron=-", "app.reminders.cron=-", "app.collection.run-on-startup=false", "app.rules.auto-validate=false"})
class ServerApplicationTests {

    @Test
    void contextLoads() {
    }

}
