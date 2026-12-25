package com.safecarespace.user.mapper;

import com.safecarespace.user.dto.UserProfileResponse;
import com.safecarespace.user.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserProfileResponse toProfileResponse(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getAccountStatus(),
                user.getDateOfBirth(),
                user.getGender(),
                user.getRegistrationNumber(),
                user.getSpecialisation(),
                user.getQualification(),
                user.getOrganisation(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
