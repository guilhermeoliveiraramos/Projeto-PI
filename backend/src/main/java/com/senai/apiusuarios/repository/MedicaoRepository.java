
package com.senai.apiusuarios.repository;

import com.senai.apiusuarios.model.Medicao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicaoRepository extends JpaRepository<Medicao, Long> {

    @Override
    @Query("SELECT m FROM Medicao m JOIN FETCH m.ciclo")
    List<Medicao> findAll();

    @Modifying
    @Query("DELETE FROM Medicao m WHERE m.ciclo.idCiclo = :idCiclo")
    void deleteByCicloIdCiclo(@Param("idCiclo") Long idCiclo);

    @Modifying
    @Query("DELETE FROM Medicao m WHERE m.ciclo.arquivo.idArquivo = :idArquivo")
    void excluirPorArquivo(@Param("idArquivo") Long idArquivo);
}
