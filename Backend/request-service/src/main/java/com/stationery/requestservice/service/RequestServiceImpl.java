package com.stationery.requestservice.service;

import com.stationery.requestservice.client.InventoryClient;
import com.stationery.requestservice.dto.RequestDto;
import com.stationery.requestservice.entity.RequestStatus;
import com.stationery.requestservice.entity.StationeryRequest;
import com.stationery.requestservice.repository.RequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RequestServiceImpl implements RequestService {

    private final RequestRepository repository;
    private final InventoryClient inventoryClient;

    @Override
    public List<StationeryRequest> createRequest(RequestDto dto) {

        if (dto.getItems() != null && !dto.getItems().isEmpty()) {
            return dto.getItems().stream()
                    .map(item -> StationeryRequest.builder()
                            .userId(dto.getUserId())
                            .itemId(item.getItemId())
                            .quantity(item.getQuantity())
                            .status(RequestStatus.PENDING)
                            .createdAt(LocalDateTime.now())
                            .build())
                    .map(repository::save)
                    .toList();
        }

        StationeryRequest request = StationeryRequest.builder()
                .userId(dto.getUserId())
                .itemId(dto.getItemId())
                .quantity(dto.getQuantity())
                .status(RequestStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        return List.of(repository.save(request));
    }

    @Override
    public List<StationeryRequest> getAllRequests() {
        return repository.findAll();
    }

    @Override
    public StationeryRequest approveRequest(Long id) {

        StationeryRequest request = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        inventoryClient.deductQuantity(request.getItemId(), request.getQuantity());

        request.setStatus(RequestStatus.APPROVED);

        return repository.save(request);
    }

    @Override
    public StationeryRequest rejectRequest(Long id) {

        StationeryRequest request = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        request.setStatus(RequestStatus.REJECTED);

        return repository.save(request);
    }

    @Override
    public List<StationeryRequest> getMyRequests(Long userId) {
        return repository.findByUserId(userId);
    }
}