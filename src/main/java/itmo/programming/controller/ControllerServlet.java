package itmo.programming.controller;

import itmo.programming.model.ResultsBean;
import jakarta.inject.Inject;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

public class ControllerServlet extends HttpServlet {

    @Inject
    private ResultsBean resultsBean;

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {

        resp.sendRedirect(req.getContextPath() + "/");
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        request.setCharacterEncoding("UTF-8");
        response.setCharacterEncoding("UTF-8");

        String clear = request.getParameter("clear");
        if (clear != null) {
            if (resultsBean != null) {
                resultsBean.clear();
            }
            request.getRequestDispatcher("/internal/view").forward(request, response);
            return;
        }

        String x = request.getParameter("x");
        String y = request.getParameter("y");
        String r = request.getParameter("r");
        String[] rArray = request.getParameterValues("r");

        boolean hasCoords = x != null && y != null && r != null && !x.isBlank() && !y.isBlank() && !r.isBlank();

        hasCoords = x != null && y != null && !x.isBlank() && !y.isBlank() && ((r != null && !r.isBlank()) || (rArray != null && rArray.length > 0));

        if (hasCoords) {
            request.getRequestDispatcher("/internal/area-check").forward(request, response);
            return;
        } else {
            request.getRequestDispatcher("/internal/view").forward(request, response);
            return;
        }
    }
}


