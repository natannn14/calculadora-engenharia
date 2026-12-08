package br.calculaeng.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class LimiteConfig implements WebMvcConfigurer {

    @Value("${app.limite.pedidos-por-minuto:0}")
    private int porMinuto;

    @Value("${app.limite.proxies-confiaveis:0}")
    private int proxiesConfiaveis;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new LimiteDePedidos(porMinuto, proxiesConfiaveis, System::currentTimeMillis))
                .addPathPatterns("/api/**");
    }
}
