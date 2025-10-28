package itmo.programming.area;

import itmo.programming.model.HitResult;
import itmo.programming.model.ResultsBean;
import jakarta.inject.Inject;
import itmo.programming.validation.InputValidator;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.OffsetDateTime;
import java.math.BigDecimal;

@WebServlet(name = "AreaCheckServlet", urlPatterns = "/internal/area-check")
public class AreaCheckServlet extends HttpServlet {

    @Inject
    private ResultsBean resultsBean;

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        long start = System.nanoTime();
        request.setCharacterEncoding("UTF-8");

        BigDecimal x = InputValidator.parseNumber(request.getParameter("x"));
        BigDecimal y = InputValidator.parseNumber(request.getParameter("y"));
        
        // Проверяем, есть ли переопределение R (для множественной обработки)
        String rOverride = (String) request.getAttribute("r_override");
        String[] rParams = request.getParameterValues("r");
        BigDecimal r = InputValidator.parseNumber(rOverride != null ? rOverride : request.getParameter("r"));

        boolean fromCanvas = "1".equals(request.getParameter("fromCanvas"));

        String err;
        if ((err = InputValidator.validateX(x)) != null) { request.setAttribute("error", err); forwardToView(request, response); return; }
        if ((err = InputValidator.validateY(y, fromCanvas)) != null) { request.setAttribute("error", err); forwardToView(request, response); return; }
        // Если множественный выбор и нет rOverride — обработаем все r из параметров одним заходом
        if (rOverride == null && rParams != null && rParams.length > 1) {
            for (String rv : rParams) {
                BigDecimal rr = InputValidator.parseNumber(rv);
                if ((err = InputValidator.validateR(rr)) != null) {
                    // пропустим некорректные значения
                    continue;
                }
                boolean hitEach = InputValidator.isHit(x, y, rr);
                BigDecimal elapsedEach = BigDecimal.valueOf(System.nanoTime() - start)
                        .divide(BigDecimal.valueOf(1_000_000));
                HitResult resEach = new HitResult(x, y, rr, hitEach, elapsedEach, OffsetDateTime.now());
                resultsBean.add(resEach);
                request.setAttribute("lastResult", resEach);
            }
            forwardToView(request, response);
            return;
        }
        if ((err = InputValidator.validateR(r)) != null) { request.setAttribute("error", err); forwardToView(request, response); return; }

        boolean hit = InputValidator.isHit(x, y, r);
        BigDecimal elapsedMs = BigDecimal.valueOf(System.nanoTime() - start)
                .divide(BigDecimal.valueOf(1_000_000));

        HitResult result = new HitResult(x, y, r, hit, elapsedMs, OffsetDateTime.now());
        resultsBean.add(result);

        request.setAttribute("lastResult", result);
        
        // Если это не include (т.е. обычный forward), переходим к view
        if (rOverride == null) {
            forwardToView(request, response);
        }
    }

    private void forwardToView(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        request.getRequestDispatcher("/internal/view").forward(request, response);
    }
}


