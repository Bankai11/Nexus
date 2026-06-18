package com.nexus.routing.repository;

import com.nexus.routing.entity.Agent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AgentRepository extends JpaRepository<Agent, Long> {

    List<Agent> findByDepartmentAndOnlineTrue(String department);

    Optional<Agent> findTopByDepartmentAndOnlineTrueOrderByWorkloadAsc(String department);
}
