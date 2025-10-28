package itmo.programming.model;

import java.io.Serializable;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.math.BigDecimal;

public class HitResult implements Serializable {
    private final BigDecimal x;
    private final BigDecimal y;
    private final BigDecimal r;
    private final boolean hit;
    private final BigDecimal processingTimeMs;
    private final OffsetDateTime timestamp;

    public HitResult(BigDecimal x, BigDecimal y, BigDecimal r, boolean hit, BigDecimal processingTimeMs, OffsetDateTime timestamp) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.hit = hit;
        this.processingTimeMs = processingTimeMs;
        this.timestamp = timestamp;
    }

    public BigDecimal getX() { return x; }
    public BigDecimal getY() { return y; }
    public BigDecimal getR() { return r; }
    public boolean isHit() { return hit; }
    public BigDecimal getProcessingTimeMs() { return processingTimeMs; }
    public String getTimestamp() { return timestamp.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss XXX")); }
}


