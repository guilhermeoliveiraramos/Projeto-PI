package com.senai.apiusuarios.repository;

import com.senai.apiusuarios.model.Ciclo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;


@Repository
public interface CicloRepository extends JpaRepository<Ciclo, Long> {
    @Modifying
@Query("DELETE FROM Ciclo c WHERE c.arquivo.idArquivo = :idArquivo")
void excluirPorArquivo(@Param("idArquivo") Long idArquivo);
}