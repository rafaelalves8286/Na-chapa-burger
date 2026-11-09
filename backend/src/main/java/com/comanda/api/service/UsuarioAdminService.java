package com.comanda.api.service;

import com.comanda.api.dto.UsuarioAdminRequest;
import com.comanda.api.dto.UsuarioResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.Status;
import com.comanda.api.model.Usuario;
import com.comanda.api.repository.UsuarioRepository;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** CRUD de usuários pelo admin (RF-041). RN10: e-mail único. Inativar = soft delete (RN06). */
@Service
public class UsuarioAdminService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;

    public UsuarioAdminService(UsuarioRepository usuarios, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.encoder = encoder;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarios.findAll(Sort.by("nome")).stream().map(UsuarioResponse::de).toList();
    }

    @Transactional
    public UsuarioResponse criar(UsuarioAdminRequest req) {
        if (req.senha() == null || req.senha().isBlank()) {
            throw ApiException.naoProcessavel("Informe uma senha para o novo usuário.");
        }
        String email = req.email().trim().toLowerCase();
        if (usuarios.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflito("Já existe uma conta com este e-mail.");
        }
        Usuario u = new Usuario();
        u.setEmail(email);
        u.setSenhaHash(encoder.encode(req.senha()));
        aplicar(u, req);
        return UsuarioResponse.de(usuarios.save(u));
    }

    @Transactional
    public UsuarioResponse atualizar(Long id, UsuarioAdminRequest req, Long idLogado) {
        Usuario u = usuarios.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Usuário não encontrado."));
        String email = req.email().trim().toLowerCase();
        if (!u.getEmail().equalsIgnoreCase(email) && usuarios.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflito("Já existe uma conta com este e-mail.");
        }
        // Não deixa o admin logado rebaixar o próprio perfil nem se inativar (evita ficar travado fora).
        if (id.equals(idLogado)) {
            if (u.getPerfil() != req.perfil()) {
                throw ApiException.naoProcessavel("Você não pode alterar o seu próprio perfil.");
            }
            if (req.status() != Status.ATIVO) {
                throw ApiException.naoProcessavel("Você não pode inativar a sua própria conta.");
            }
        }
        u.setEmail(email);
        if (req.senha() != null && !req.senha().isBlank()) {
            u.setSenhaHash(encoder.encode(req.senha()));
        }
        aplicar(u, req);
        return UsuarioResponse.de(usuarios.save(u));
    }

    @Transactional
    public UsuarioResponse mudarStatus(Long id, Status status, Long idLogado) {
        if (id.equals(idLogado) && status != Status.ATIVO) {
            throw ApiException.naoProcessavel("Você não pode inativar a sua própria conta.");
        }
        Usuario u = usuarios.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Usuário não encontrado."));
        u.setStatus(status);
        return UsuarioResponse.de(usuarios.save(u));
    }

    private void aplicar(Usuario u, UsuarioAdminRequest req) {
        u.setNome(req.nome().trim());
        u.setPerfil(req.perfil());
        u.setTelefone(req.telefone() == null || req.telefone().isBlank() ? null : req.telefone().trim());
        u.setEndereco(req.endereco() == null || req.endereco().isBlank() ? null : req.endereco().trim());
        u.setStatus(req.status());
    }
}
