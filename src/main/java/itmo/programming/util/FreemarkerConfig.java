package itmo.programming.util;

import freemarker.cache.ClassTemplateLoader;
import freemarker.cache.NullCacheStorage;
import freemarker.template.Configuration;
import freemarker.template.TemplateExceptionHandler;
import freemarker.template.Version;

import jakarta.servlet.ServletContext;

public final class FreemarkerConfig {
    private static final Version FREEMARKER_VERSION = Configuration.VERSION_2_3_32;

    private FreemarkerConfig() { }

    public static Configuration getConfiguration(ServletContext context) {
        Object existing = context.getAttribute("__fm_cfg");
        if (existing instanceof Configuration) {
            return (Configuration) existing;
        }

        Configuration cfg = new Configuration(FREEMARKER_VERSION);
        cfg.setDefaultEncoding("UTF-8");
        cfg.setTemplateLoader(new ClassTemplateLoader(FreemarkerConfig.class.getClassLoader(), "/templates"));
        cfg.setCacheStorage(NullCacheStorage.INSTANCE);
        cfg.setTemplateExceptionHandler(TemplateExceptionHandler.RETHROW_HANDLER);
        cfg.setNumberFormat("computer");
        context.setAttribute("__fm_cfg", cfg);
        return cfg;
    }
}


