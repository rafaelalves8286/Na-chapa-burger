package com.comanda.api.service;

import com.comanda.api.dto.AuthResponse;
import com.comanda.api.dto.LoginRequest;
import com.comanda.api.dto.RegisterRequest;
import com.comanda.api.dto.UsuarioResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.Perfil;
import com.comanda.api.model.Status;
import com.comanda.api.model.Usuario;
import com.comanda.api.repository.UsuarioRepository;
import com.comanda.api.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Login (RF-038) e cadastro público de cliente (RF-039). Regra de negócio fica aqui, não no controller (RNF04). */
@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwtService) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        // Mesma mensagem para e-mail inexistente, senha errada ou usuário inativo (não revela qual foi).
        Usuario u = usuarios.findByEmailIgnoreCase(req.email().trim())
                .filter(x -> x.getStatus() == Status.ATIVO)
                .filter(x -> encoder.matches(req.senha(), x.getSenhaHash()))
                .orElseThrow(() -> ApiException.naoAutorizado("E-mail ou senha inválidos."));
        return resposta(u);
    }

    /** RN10: e-mail único (409). Qualquer pessoa só consegue criar conta com perfil CLIENTE. */
    @Transactional
    public AuthResponse registrar(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (usuarios.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflito("Já existe uma conta com este e-mail.");
        }
        Usuario u = new Usuario();
        u.setNome(req.nome().trim());
        u.setEmail(email);
        u.setSenhaHash(encoder.encode(req.senha()));
        u.setPerfil(Perfil.CLIENTE);
        u.setTelefone(req.telefone());
        u.setEndereco(req.endereco().trim());
        u.setStatus(Status.ATIVO);
        return resposta(usuarios.save(u));
    }

    private AuthResponse resposta(Usuario u) {
        return new AuthResponse(jwtService.gerar(u.getId(), u.getPerfil()), UsuarioResponse.de(u));
    }
}
