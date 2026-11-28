package com.oziris.server.calendar;

import com.oziris.server.calendar.service.DeadlineService;
import com.oziris.server.rule.model.Deadline;
import org.junit.jupiter.api.Test;
import java.time.LocalDate;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class DeadlineServiceTests {
    private final DeadlineService deadlines = new DeadlineService();

    @Test
    void resolvesAnnualAndRelativeDeadlines() {
        LocalDate from = LocalDate.of(2026,1,1), to = LocalDate.of(2026,12,31);
        Deadline annual = new Deadline("Annual","ANNUAL",null,10,15,null,null);
        Deadline relative = new Deadline("Relative","PROFILE_DATE_OFFSET",null,null,null,"identityCardExpiryDate",30);
        assertEquals(List.of(LocalDate.of(2026,10,15)),deadlines.resolve(annual,null,from,to));
        assertEquals(List.of(LocalDate.of(2026,2,9)),deadlines.resolve(relative,LocalDate.of(2026,1,10),from,to));
        assertTrue(deadlines.resolve(relative,null,from,to).isEmpty());
    }

    @Test
    void doesNotInventDatesForTextOnlyDeadlines() {
        assertTrue(deadlines.resolve(new Deadline("Unspecified","TEXT_ONLY",null,null,null,null,null),
                null,LocalDate.of(2026,1,1),LocalDate.of(2026,12,31)).isEmpty());
    }
}
