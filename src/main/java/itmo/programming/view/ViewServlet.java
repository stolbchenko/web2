package itmo.programming.view;

import freemarker.template.Configuration;
import freemarker.template.Template;
import freemarker.template.TemplateException;
import itmo.programming.model.ResultsBean;
import jakarta.inject.Inject;
import itmo.programming.util.FreemarkerConfig;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.HashMap;
import java.util.Map;

@WebServlet(name = "ViewServlet", urlPatterns = "/internal/view")
public class ViewServlet extends HttpServlet {
    @Inject
    private ResultsBean resultsBean;
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        render(request, response);
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.sendError(HttpServletResponse.SC_METHOD_NOT_ALLOWED);
    }

    private void render(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setCharacterEncoding("UTF-8");
        response.setContentType("text/html;charset=UTF-8");

        Configuration cfg = FreemarkerConfig.getConfiguration(getServletContext());
        Template template = cfg.getTemplate("index.ftl");

        Map<String, Object> model = new HashMap<>();
        model.put("results", resultsBean.getAll());
        model.put("error", request.getAttribute("error"));
        model.put("lastResult", request.getAttribute("lastResult"));
        model.put("contextPath", request.getContextPath());

        try (PrintWriter writer = response.getWriter()) {
            template.process(model, writer);
        } catch (TemplateException e) {
            response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Template error");
        }
    }
}


