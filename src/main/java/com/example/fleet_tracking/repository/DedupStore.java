package com.example.fleet_tracking.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.time.Duration;
import java.util.UUID;

@Repository
@RequiredArgsConstructor
public class DedupStore{

    private static final Duration TTL = Duration.ofMinutes(10);

    private final StringRedisTemplate redis;

    public boolean markIfFirst(UUID eventId){
        Boolean created = redis.opsForValue()
                .setIfAbsent("fleet:seen:" +  eventId, "1", TTL);
            return Boolean.TRUE.equals(created);
        }

    }

