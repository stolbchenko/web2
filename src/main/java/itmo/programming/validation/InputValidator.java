package itmo.programming.validation;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

public final class InputValidator {
    private static final MathContext MC = new MathContext(50, RoundingMode.HALF_UP);

    private static final Set<BigDecimal> ALLOWED_Y = setOf("-2","-1.5","-1","-0.5","0","0.5","1","1.5","2");
    private static final Set<BigDecimal> ALLOWED_R = setOf("1","1.5","2","2.5","3");

    private InputValidator() { }

    public static BigDecimal parseNumber(String raw) {
        if (raw == null) return null;
        String normalized = raw.trim().replace(',', '.');
        if (normalized.isEmpty()) return null;
        try {
            return new BigDecimal(normalized);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    public static String validateX(BigDecimal x) {
        if (x == null) return "Неверный формат X. Ожидается число.";
        // Расширенный диапазон для возможности клика за пределами основной области
        if (!(x.compareTo(bd("-5")) >= 0 && x.compareTo(bd("5")) <= 0)) return "X вне диапазона [-5;5]";
        return null;
    }

    public static String validateR(BigDecimal r) {
        if (r == null) return "Неверный формат R. Допустимые значения: " + join(ALLOWED_R) + ".";
        if (!ALLOWED_R.contains(r)) return "R вне допустимого набора: " + join(ALLOWED_R);
        return null;
    }

    public static String validateY(BigDecimal y, boolean fromCanvas) {
        if (y == null) return "Неверный формат Y.";
        if (fromCanvas) {
            // Расширенный диапазон для возможности клика за пределами основной области
            if (y.compareTo(bd("-5")) < 0 || y.compareTo(bd("5")) > 0) return "Y вне диапазона [-5;5]";
        } else {
            if (!ALLOWED_Y.contains(y)) return "Y вне допустимого набора: " + join(ALLOWED_Y);
        }
        return null;
    }

    public static boolean isHit(BigDecimal x, BigDecimal y, BigDecimal r) {
        BigDecimal ZERO = bd("0");
        BigDecimal TWO  = bd("2");

        boolean inRectangle = x.compareTo(ZERO) >= 0
                && y.compareTo(ZERO) >= 0
                && x.compareTo(r) <= 0
                && y.compareTo(r.divide(TWO, MC)) <= 0;

        boolean inTriangle = x.compareTo(ZERO) <= 0
                && y.compareTo(ZERO) <= 0
                && x.compareTo(r.negate()) >= 0
                && y.compareTo(r.divide(TWO, MC).negate()) >= 0
                && y.add(x.divide(TWO, MC)).add(r.divide(TWO, MC)).compareTo(ZERO) >= 0;

        BigDecimal left = x.pow(2, MC).add(y.pow(2, MC), MC);
        BigDecimal right = r.pow(2, MC);
        boolean inQuarterCircle = x.compareTo(ZERO) >= 0
                && y.compareTo(ZERO) <= 0
                && left.compareTo(right) <= 0;

        return inRectangle || inTriangle || inQuarterCircle;
    }

    // utils
    private static BigDecimal bd(String s) { return new BigDecimal(s); }
    private static Set<BigDecimal> setOf(String... vals) {
        return Arrays.stream(vals).map(BigDecimal::new).collect(Collectors.toSet());
    }
    private static String join(Set<BigDecimal> set) {
        return set.stream().map(v -> v.stripTrailingZeros().toPlainString()).sorted().collect(Collectors.joining(", "));
    }
}


