package com.comanda.api.security;

import com.comanda.api.model.Status;
import com.comanda.api.repository.UsuarioRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Lê `Authorization: Bearer <token>`, valida e coloca o usuário no contexto de segurança. */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UsuarioRepository usuarios;

    public JwtAuthFilter(JwtService jwtService, UsuarioRepository usuarios) {
        this.jwtService = jwtService;
        this.usuarios = usuarios;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String cabecalho = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (cabecalho != null && cabecalho.startsWith("Bearer ")
                && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                Claims claims = jwtService.validar(cabecalho.substring(7));
                Long id = Long.valueOf(claims.getSubject());
                // Confere no banco: se o usuário foi desativado, o token antigo para de valer.
                usuarios.findById(id).filter(u -> u.getStatus() == Status.ATIVO).ifPresent(u -> {
                    UsuarioLogado principal = new UsuarioLogado(u.getId(), u.getEmail(), u.getPerfil());
                    var autenticacao = new UsernamePasswordAuthenticationToken(principal, null,
                            List.of(new SimpleGrantedAuthority("ROLE_" + u.getPerfil().name())));
                    autenticacao.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(autenticacao);
                });
            } catch (JwtException | IllegalArgumentException e) {
                // Token inválido ou expirado: segue sem autenticação; rotas protegidas respondem 401.
            }
        }
        chain.doFilter(request, response);
    }
}
