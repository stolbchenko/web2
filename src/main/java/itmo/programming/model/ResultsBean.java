package itmo.programming.model;

import jakarta.enterprise.context.SessionScoped;
import jakarta.inject.Named;
import java.io.Serializable;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Named("resultsBean")
@SessionScoped
public class ResultsBean implements Serializable {
    private static final long serialVersionUID = 1L;

    private final List<HitResult> results = new ArrayList<>();

    public synchronized void add(HitResult result) {
        results.add(result);
    }

    public synchronized List<HitResult> getAll() {
        return Collections.unmodifiableList(new ArrayList<>(results));
    }

    public synchronized void clear() {
        results.clear();
    }
}


