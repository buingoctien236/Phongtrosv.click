    using System;
    using System.Collections.Generic;
    using System.Linq;
    using System.Threading.Tasks;
    using Microsoft.EntityFrameworkCore;
    using backend.Entities;

    namespace backend.Data
    {
        public class DataContext : DbContext
        {
            public DataContext(DbContextOptions options) : base(options)
            {
            }
public DbSet<News> News { get; set; }
                public DbSet<User> Users { get; set; }
               
            public DbSet<Post> Posts { get; set; }
            public DbSet<FollowPost> FollowPosts { get; set; } 
             public DbSet<Transaction> Transactions { get; set; }
                protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Cấu hình quan hệ User - Transaction
            modelBuilder.Entity<Transaction>()
                .HasOne(t => t.User)
                .WithMany()
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Index cho tìm kiếm nhanh
            modelBuilder.Entity<Transaction>()
                .HasIndex(t => t.OrderCode)
                .IsUnique();
            
            modelBuilder.Entity<Transaction>()
                .HasIndex(t => t.UserId);
        }
        }
    }