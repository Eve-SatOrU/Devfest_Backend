module.exports = (sequelize, DataTypes) => {
  const Registration = sequelize.define('Registration', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    
    fullName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        len: {
          args: [2, 100],
          msg: 'Full name must be between 2 and 100 characters'
        },
        notEmpty: {
          msg: 'Full name is required'
        },
        is: {
          args: /^[a-zA-ZÀ-ÿ\s]+$/,
          msg: 'Full name can only contain letters and spaces'
        }
      }
    },
    
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: {
          msg: 'Please provide a valid email address'
        },
        len: {
          args: [5, 254],
          msg: 'Email must be between 5 and 254 characters'
        }
      },
      set(value) {
        if (value) {
          this.setDataValue('email', value.toLowerCase().trim());
        }
      }
    },
    
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        is: {
          args: /^[\+]?[\d\s\-()]{10,20}$/,
          msg: 'Please provide a valid phone number'
        }
      }
    },
    
    majorStudy: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        len: {
          args: [2, 100],
          msg: 'Major study must be between 2 and 100 characters'
        },
        notEmpty: {
          msg: 'Major study is required'
        }
      }
    },
    
    academicYear: {
      type: DataTypes.ENUM(
        '1st year', 
        '2nd year', 
        '3rd year', 
        '4th year', 
        '5th year', 
        'graduate student', 
        'professional'
      ),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Academic year is required'
        }
      }
    },
    
    subjectInterests: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      validate: {
        isArray(value) {
          if (!Array.isArray(value)) {
            throw new Error('Subject interests must be an array');
          }
          if (value.length === 0) {
            throw new Error('At least one subject interest must be selected');
          }
          if (value.length > 5) {
            throw new Error('Maximum 5 subject interests allowed');
          }
          
          const validInterests = [
            'cloud computing',
            'ai', 
            'web dev',
            'mobile dev',
            'data science',
            'cs',
            'devops',
            'blockchain',
            'iot',
            'game dev',
            'ui ux',
            'other'
          ];
          
          const invalidInterests = value.filter(interest => 
            !validInterests.includes(interest.toLowerCase())
          );
          
          if (invalidInterests.length > 0) {
            throw new Error(`Invalid subject interests: ${invalidInterests.join(', ')}`);
          }
        }
      }
    },
    
    status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'cancelled'),
      defaultValue: 'pending'
    },
    
    registrationHash: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
    },
    
    submissionIp: {
      type: DataTypes.INET,
      allowNull: true
    }
    
  }, {
    tableName: 'registrations',
    timestamps: true,
    paranoid: true,
    
    indexes: [
      {
        unique: true,
        fields: ['email']
      },
      {
        fields: ['status']
      },
      {
        fields: ['academicYear']
      },
      {
        fields: ['createdAt']
      },
      {
        fields: ['registrationHash']
      }
    ],
    
    hooks: {
      beforeCreate: async (registration) => {
        const bcrypt = require('bcryptjs');
        const crypto = require('crypto');
        
        const hashData = `${registration.email}-${registration.fullName}-${Date.now()}`;
        registration.registrationHash = crypto
          .createHash('sha256')
          .update(hashData)
          .digest('hex')
          .substring(0, 32);
      },
      
      beforeSave: (registration) => {
        if (registration.fullName) {
          registration.fullName = registration.fullName
            .trim()
            .replace(/\s+/g, ' ') 
            .replace(/[^\w\s]/gi, '');
        }
        
        if (registration.majorStudy) {
          registration.majorStudy = registration.majorStudy.trim();
        }
      }
    }
  });

  Registration.prototype.getPublicData = function() {
    return {
      id: this.id,
      fullName: this.fullName,
      academicYear: this.academicYear,
      majorStudy: this.majorStudy,
      subjectInterests: this.subjectInterests,
      status: this.status,
      createdAt: this.createdAt
    };
  };

  return Registration;
};
