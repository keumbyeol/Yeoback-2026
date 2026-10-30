package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.ChatDto;
import org.example.service.ChatMessageService;
import org.example.service.ChatPresenceService;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class ChatSocketController {
    private final ChatMessageService messages;
    private final ChatPresenceService presence;

    @MessageMapping("/chat/{roomId}/send")
    public void send(@DestinationVariable Long roomId, Principal principal,
                     ChatDto.SendMessageRequest request) {
        if (principal == null) throw new IllegalArgumentException("인증이 필요합니다.");
        messages.send(roomId, principal.getName(), request.content());
    }

    @MessageMapping("/chat/{roomId}/join")
    public void join(@DestinationVariable Long roomId, Principal principal,
                     StompHeaderAccessor accessor) {
        if (principal == null) throw new IllegalArgumentException("인증이 필요합니다.");
        presence.join(roomId, principal.getName(), accessor.getSessionId());
    }

    @MessageMapping("/chat/{roomId}/leave")
    public void leave(@DestinationVariable Long roomId, Principal principal,
                      StompHeaderAccessor accessor) {
        if (principal == null) throw new IllegalArgumentException("인증이 필요합니다.");
        presence.leave(roomId, accessor.getSessionId());
    }
}
