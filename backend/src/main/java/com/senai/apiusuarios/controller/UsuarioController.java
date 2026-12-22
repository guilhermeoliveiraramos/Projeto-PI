
package com.senai.apiusuarios.controller;

import com.senai.apiusuarios.model.Cargo;
import com.senai.apiusuarios.model.Usuario;
import com.senai.apiusuarios.repository.UsuarioRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioRepository repository;
    private final BCryptPasswordEncoder passwordEncoder;

    private static final Pattern EMAIL_REGEX =
            Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    public UsuarioController(UsuarioRepository repository) {
        this.repository = repository;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    // Verifica se o usuário logado é GERENTE.
    private boolean ehGerente(Long idUsuarioLogado) {
        if (idUsuarioLogado == null) {
            return false;
        }

        return repository.findById(idUsuarioLogado)
                .map(u -> u.getCargo() != null &&
                        u.getCargo().equalsIgnoreCase(Cargo.GERENTE.name()))
                .orElse(false);
    }

    // Remove a senha e protege os dados pessoais.
    private void protegerDados(Usuario usuario, boolean gerente) {

        usuario.setSenha(null);

        if (!gerente) {
            usuario.setEmail(null);
            usuario.setDataNascimento(null);
            usuario.setSexo(null);
        }
    }

    // Lista usuários.
    @GetMapping
    public List<Usuario> listar(
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        boolean gerente = ehGerente(idUsuarioLogado);

        List<Usuario> usuarios = repository.findAll();

        usuarios.forEach(u -> protegerDados(u, gerente));

        return usuarios;
    }

    // Cadastra usuários.
    @PostMapping
    public ResponseEntity<?> criar(
            @RequestBody Usuario usuario,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        // Valida e-mail.
        if (usuario.getEmail() == null ||
                !EMAIL_REGEX.matcher(usuario.getEmail()).matches()) {

            return ResponseEntity.badRequest()
                    .body("Formato de e-mail inválido!");
        }

        // Verifica e-mail duplicado.
        if (repository.existsByEmail(usuario.getEmail())) {
            return ResponseEntity.badRequest()
                    .body("Este e-mail já está cadastrado!");
        }

        // Valida data de nascimento.
        if (usuario.getDataNascimento() == null) {
            return ResponseEntity.badRequest()
                    .body("A data de nascimento é obrigatória!");
        }

        if (usuario.getDataNascimento().isAfter(LocalDate.now())) {
            return ResponseEntity.badRequest()
                    .body("A data de nascimento não pode ser futura!");
        }

        // Valida idade mínima.
        int idade = Period.between(
                usuario.getDataNascimento(),
                LocalDate.now()
        ).getYears();

        if (idade < 18) {
            return ResponseEntity.badRequest()
                    .body("Cadastro permitido apenas para maiores de 18 anos!");
        }

        // Valida sexo.
        if (usuario.getSexo() == null ||
                (!usuario.getSexo().equalsIgnoreCase("HOMEM") &&
                        !usuario.getSexo().equalsIgnoreCase("MULHER") &&
                        !usuario.getSexo().equalsIgnoreCase("TRANS"))) {

            return ResponseEntity.badRequest()
                    .body("Selecione um sexo válido (Homem, Mulher ou Trans)!");
        }

        usuario.setSexo(usuario.getSexo().toUpperCase());

        // Somente GERENTE pode escolher o cargo.
        if (ehGerente(idUsuarioLogado)) {

            if (usuario.getCargo() == null ||
                    usuario.getCargo().isBlank()) {

                return ResponseEntity.badRequest()
                        .body("Selecione um cargo válido!");
            }

            String cargo = usuario.getCargo().toUpperCase();

            if (!cargo.equals(Cargo.GERENTE.name()) &&
                    !cargo.equals(Cargo.ENGENHEIRO.name()) &&
                    !cargo.equals(Cargo.OPERADOR.name())) {

                return ResponseEntity.badRequest()
                        .body("Cargo inválido!");
            }

            usuario.setCargo(cargo);

        } else {
            usuario.setCargo(Cargo.OPERADOR.name());
        }

        // Valida senha.
        if (usuario.getSenha() == null ||
                usuario.getSenha().isBlank()) {

            return ResponseEntity.badRequest()
                    .body("A senha é obrigatória!");
        }

        // Criptografa senha.
        usuario.setSenha(passwordEncoder.encode(usuario.getSenha()));

        Usuario usuarioSalvo = repository.save(usuario);

        usuarioSalvo.setSenha(null);

        return ResponseEntity.ok(usuarioSalvo);
    }

    // Login.
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Usuario dadosLogin) {

        return repository.findByEmail(dadosLogin.getEmail())
                .filter(usuario ->
                        dadosLogin.getSenha() != null &&
                                passwordEncoder.matches(
                                        dadosLogin.getSenha(),
                                        usuario.getSenha()
                                )
                )
                .map(usuario -> {
                    usuario.setSenha(null);
                    return ResponseEntity.ok(usuario);
                })
                .orElse(ResponseEntity.status(401).build());
    }

    // Atribui cargo de GERENTE.
    @PatchMapping("/{id}/atribuir-gerente")
    public ResponseEntity<?> atribuirGerente(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!ehGerente(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Acesso negado! Apenas um Gerente pode atribuir este cargo.");
        }

        return repository.findById(id)
                .map(usuario -> {

                    usuario.setCargo(Cargo.GERENTE.name());

                    Usuario atualizado = repository.save(usuario);

                    atualizado.setSenha(null);

                    return ResponseEntity.ok(atualizado);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Altera cargo de usuário.
    @PatchMapping("/{id}/cargo")
    public ResponseEntity<?> alterarCargo(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!ehGerente(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Acesso negado! Apenas um Gerente pode alterar cargos.");
        }

        String novoCargo = body.get("cargo");

        if (novoCargo == null || novoCargo.isBlank()) {
            return ResponseEntity.badRequest()
                    .body("Informe o novo cargo.");
        }

        novoCargo = novoCargo.toUpperCase();

        if (!novoCargo.equals(Cargo.GERENTE.name()) &&
                !novoCargo.equals(Cargo.ENGENHEIRO.name()) &&
                !novoCargo.equals(Cargo.OPERADOR.name())) {

            return ResponseEntity.badRequest()
                    .body("Cargo inválido!");
        }

        final String cargoFinal = novoCargo;

        return repository.findById(id)
                .map(usuario -> {

                    usuario.setCargo(cargoFinal);

                    Usuario atualizado = repository.save(usuario);

                    atualizado.setSenha(null);

                    return ResponseEntity.ok(atualizado);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Exclui usuários.
    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluir(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!ehGerente(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Sem permissão! Apenas Gerentes podem excluir usuários.");
        }

        if (id.equals(idUsuarioLogado)) {
            return ResponseEntity.badRequest()
                    .body("Você não pode excluir seu próprio usuário!");
        }

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repository.deleteById(id);

        return ResponseEntity.ok()
                .body("Usuário excluído com sucesso!");
    }

    // Atualiza usuários.
    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(
            @PathVariable Long id,
            @RequestBody Usuario usuario,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!ehGerente(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Sem permissão! Apenas Gerentes podem editar usuários.");
        }

        return repository.findById(id)
                .map(existente -> {

                    // Mantém o ID original.
                    usuario.setIdUsuario(id);

                    // Impede alteração de cargo pelo PUT.
                    usuario.setCargo(existente.getCargo());

                    // Preserva senha se o campo estiver vazio.
                    if (usuario.getSenha() == null ||
                            usuario.getSenha().isBlank()) {

                        usuario.setSenha(existente.getSenha());

                    } else {
                        usuario.setSenha(
                                passwordEncoder.encode(usuario.getSenha())
                        );
                    }

                    Usuario atualizado = repository.save(usuario);

                    atualizado.setSenha(null);

                    return ResponseEntity.ok(atualizado);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Busca usuário por ID.
    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        boolean gerente = ehGerente(idUsuarioLogado);

        return repository.findById(id)
                .map(usuario -> {

                    protegerDados(usuario, gerente);

                    return ResponseEntity.ok(usuario);
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
