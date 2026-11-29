package de.wgeasy.api;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;import java.math.BigDecimal;import java.time.LocalDate;import java.time.LocalDateTime;
@Entity @Table(name="expenses")
public class Expense{
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,length=120) private String title;
 @Column(nullable=false,precision=10,scale=2) private BigDecimal amount;
 @Column(nullable=false,length=100) private String paidBy;
 @Column(nullable=false) private LocalDate expenseDate;
 @Column(nullable=false,updatable=false) private LocalDateTime createdAt=LocalDateTime.now();
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "house_id")
    private House house;
 protected Expense(){}
 public Expense(String title,BigDecimal amount,String paidBy,LocalDate expenseDate,House house){this.title=title;this.amount=amount;this.paidBy=paidBy;this.expenseDate=expenseDate;this.house=house;}
 public Long getId(){return id;}public String getTitle(){return title;}public BigDecimal getAmount(){return amount;}public String getPaidBy(){return paidBy;}public LocalDate getExpenseDate(){return expenseDate;}public LocalDateTime getCreatedAt(){return createdAt;}
 @JsonIgnore public House getHouse(){return house;}
}
