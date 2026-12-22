
package com.senai.apiusuarios.controller;

import com.senai.apiusuarios.controller.UsuarioController;
import com.senai.apiusuarios.model.Usuario;
import com.senai.apiusuarios.repository.UsuarioRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UsuarioControllerTest {

    @Mock
    private UsuarioRepository repository;

    @InjectMocks
    private UsuarioController controller;

    private Usuario gerente;
    private Usuario engenheiro;
    private Usuario operador;
    private Usuario usuarioAlvo;

    @BeforeEach
    void configurarUsuarios() {

        gerente = new Usuario();
        gerente.setIdUsuario(1L);
        gerente.setNomeUsuario("Gerente");
        gerente.setCargo("GERENTE");
        gerente.setEmail("gerente@teste.com");
        gerente.setSenha("hash-gerente");

        engenheiro = new Usuario();
        engenheiro.setIdUsuario(2L);
        engenheiro.setNomeUsuario("Engenheiro");
        engenheiro.setCargo("ENGENHEIRO");
        engenheiro.setEmail("engenheiro@teste.com");
        engenheiro.setSenha("hash-engenheiro");

        operador = new Usuario();
        operador.setIdUsuario(3L);
        operador.setNomeUsuario("Operador");
        operador.setCargo("OPERADOR");
        operador.setEmail("operador@teste.com");
        operador.setSenha("hash-operador");

        usuarioAlvo = new Usuario();
        usuarioAlvo.setIdUsuario(4L);
        usuarioAlvo.setNomeUsuario("Usuario Teste");
        usuarioAlvo.setCargo("OPERADOR");
        usuarioAlvo.setEmail("usuario@teste.com");
        usuarioAlvo.setSenha("hash-antigo");
    }

    // GERENTE pode editar.
    @Test
    void gerentePodeEditarUsuario() {

        when(repository.findById(1L)).thenReturn(Optional.of(gerente));
        when(repository.findById(4L)).thenReturn(Optional.of(usuarioAlvo));
        when(repository.save(any(Usuario.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Usuario alteracao = new Usuario();
        alteracao.setNomeUsuario("Nome Alterado");
        alteracao.setEmail("alterado@teste.com");
        alteracao.setSenha("");

        ResponseEntity<?> resposta =
                controller.atualizar(4L, alteracao, 1L);

        assertEquals(200, resposta.getStatusCode().value());

        Usuario resultado = (Usuario) resposta.getBody();

        assertNotNull(resultado);
        assertEquals("Nome Alterado", resultado.getNomeUsuario());
        assertEquals("GERENTE".equals(resultado.getCargo()), false);
        assertEquals("OPERADOR", resultado.getCargo());
        assertNull(resultado.getSenha());
    }

    // ENGENHEIRO não pode editar.
    @Test
    void engenheiroNaoPodeEditarUsuario() {

        when(repository.findById(2L))
                .thenReturn(Optional.of(engenheiro));

        ResponseEntity<?> resposta =
                controller.atualizar(4L, new Usuario(), 2L);

        assertEquals(403, resposta.getStatusCode().value());

        verify(repository, never()).save(any(Usuario.class));
    }

    // OPERADOR não pode editar.
    @Test
    void operadorNaoPodeEditarUsuario() {

        when(repository.findById(3L))
                .thenReturn(Optional.of(operador));

        ResponseEntity<?> resposta =
                controller.atualizar(4L, new Usuario(), 3L);

        assertEquals(403, resposta.getStatusCode().value());

        verify(repository, never()).save(any(Usuario.class));
    }

    // GERENTE pode alterar cargo.
    @Test
    void gerentePodeAlterarCargo() {

        when(repository.findById(1L)).thenReturn(Optional.of(gerente));
        when(repository.findById(4L)).thenReturn(Optional.of(usuarioAlvo));
        when(repository.save(any(Usuario.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ResponseEntity<?> resposta =
                controller.alterarCargo(
                        4L,
                        Map.of("cargo", "ENGENHEIRO"),
                        1L
                );

        assertEquals(200, resposta.getStatusCode().value());

        Usuario resultado = (Usuario) resposta.getBody();

        assertNotNull(resultado);
        assertEquals("ENGENHEIRO", resultado.getCargo());
        assertNull(resultado.getSenha());
    }

    // GERENTE pode excluir outro usuário.
    @Test
    void gerentePodeExcluirOutroUsuario() {

        when(repository.findById(1L)).thenReturn(Optional.of(gerente));
        when(repository.existsById(4L)).thenReturn(true);

        ResponseEntity<?> resposta =
                controller.excluir(4L, 1L);

        assertEquals(200, resposta.getStatusCode().value());

        verify(repository).deleteById(4L);
    }

    // GERENTE não pode excluir a própria conta.
    @Test
    void gerenteNaoPodeExcluirPropriaConta() {

        when(repository.findById(1L)).thenReturn(Optional.of(gerente));

        ResponseEntity<?> resposta =
                controller.excluir(1L, 1L);

        assertEquals(400, resposta.getStatusCode().value());

        verify(repository, never()).deleteById(anyLong());
    }

    // A API não pode retornar senhas na listagem.
    @Test
    void listagemNaoDeveRetornarSenhas() {

        when(repository.findById(1L)).thenReturn(Optional.of(gerente));
        when(repository.findAll())
                .thenReturn(List.of(gerente, engenheiro, operador));

        List<Usuario> resultado = controller.listar(1L);

        assertEquals(3, resultado.size());

        for (Usuario usuario : resultado) {
            assertNull(usuario.getSenha());
        }
    }

    // Usuário comum não deve visualizar dados pessoais dos outros.
    @Test
    void operadorNaoVisualizaDadosPessoais() {

        when(repository.findById(3L))
                .thenReturn(Optional.of(operador));

        when(repository.findAll())
                .thenReturn(List.of(gerente, engenheiro, operador));

        List<Usuario> resultado = controller.listar(3L);

        for (Usuario usuario : resultado) {
            assertNull(usuario.getSenha());
            assertNull(usuario.getEmail());
            assertNull(usuario.getDataNascimento());
            assertNull(usuario.getSexo());
        }
    }
}
