package com.events.venuebackend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "venue")
public class Venue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long venueId;

    @NotBlank
    @Column(nullable = false, unique = true, length = 20)
    private String venueCode;

    @NotBlank
    @Column(nullable = false, length = 100)
    private String venueName;

    @Column(length = 200)
    private String address;

    @NotBlank
    @Column(nullable = false, length = 50)
    private String city;

    @NotNull
    @Min(1)
    @Column(nullable = false)
    private Integer capacity;

    @Column(length = 255)
    private String facilities;

    public Long getVenueId() { return venueId; }
    public void setVenueId(Long venueId) { this.venueId = venueId; }
    public String getVenueCode() { return venueCode; }
    public void setVenueCode(String venueCode) { this.venueCode = venueCode; }
    public String getVenueName() { return venueName; }
    public void setVenueName(String venueName) { this.venueName = venueName; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }
    public String getFacilities() { return facilities; }
    public void setFacilities(String facilities) { this.facilities = facilities; }
}